from django.shortcuts import render

# Create your views here.
from rest_framework.decorators import api_view
from rest_framework.response import Response
from .models import Kendra
from geopy.distance import geodesic
from django.views.decorators.csrf import csrf_exempt
from django.utils.decorators import method_decorator

from django.utils.decorators import decorator_from_middleware
from django.middleware.csrf import CsrfViewMiddleware
from difflib import get_close_matches

from .models import Kendra, ChatQA
import difflib
import re   # ✅ added for link detection


# CSRF-exempt view wrapper for APIView
def csrf_exempt_api_view(view_func):
    return csrf_exempt(api_view(['POST'])(view_func))


@csrf_exempt
@api_view(['POST'])
def chatbot_query(request):
    question = request.data.get('question', '').strip().lower()

    lat_str = request.data.get("lat")
    lng_str = request.data.get("lng")
    
    user_location = None
    if lat_str and lng_str:
        try:
            user_location = (float(lat_str), float(lng_str))
        except (ValueError, TypeError):
            pass

    match = ChatQA.objects.filter(question__icontains=question).first()
    if match:
        reply = match.answer
        # Convert any URLs in the answer into clickable links
        url_pattern = r'(https?://[^\s]+)'
        reply = re.sub(url_pattern, r'<a href="\1" target="_blank">\1</a>', reply)
        # ✅ Preserve line breaks only if present in DB answer
        if "\n" in reply:
            reply = reply.replace("\n", "<br>")
        return Response({"reply": reply})

    if any(word in question for word in ['near', 'nearest', 'nearby', 'kendra', 'eseva', 'maha', 'maha eseva', 'e-seva', 'E-seva']):
        if not user_location:
            return Response({"reply": "To find the nearest kendra, please allow access to your location."})
            
        kendras = Kendra.objects.all()
        if not kendras.exists():
            return Response({ "reply": "No kendras available right now." })

        results = sorted(
            [(k, geodesic(user_location, (k.latitude, k.longitude)).km) for k in kendras],
            key=lambda x: x[1]
        )[:5]

        lines = []
        for k, dist in results:
            lines.append(f"<b>{k.name}</b><br>{k.address}<br>{dist:.2f} km away <br>Timing:{k.timings}")

        return Response({
            "reply": "<br><br>".join(lines)
        })

    elif any(word in question for word in ['services of', 'service of', 'provide', 'offers', 'offered']):
        kendras = Kendra.objects.all()

        # Step 1: Direct match (if kendra name is mentioned in user input)
        for k in kendras:
            if k.name.lower() in question:
                services = [s.strip() for s in k.services.split(",")]
                return Response({
                    "reply": f"<b>{k.name}</b><br>Services offered:<br>- " + "<br>- ".join(services)
                })

    kendras = Kendra.objects.all()
    kendra_names = [k.name.lower() for k in kendras]
    closest = get_close_matches(question, kendra_names, n=1, cutoff=0.4)

    if closest:
        matched = next(k for k in kendras if k.name.lower() == closest[0])
        services = [s.strip() for s in matched.services.split(",")]
        return Response({
            "reply": f"<b>{matched.name}</b><br>Services offered:<br>- " + "<br>- ".join(services)
        })

    # Step 3: fallback generic
    if kendras.exists():
        default_services = [s.strip() for s in kendras.first().services.split(",")]
        return Response({
            "reply": "Most Maha e-Seva Kendras offer services like Aadhar, PAN, bill payments, and more. You can ask about a specific Kendra for detailed services."
        })


def chatbot_ui(request):
    return render(request, 'chatbot.html')
