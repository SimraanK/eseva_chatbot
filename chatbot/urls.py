

from django.urls import path
from .views import chatbot_query, chatbot_ui

urlpatterns = [
    path('', chatbot_ui, name='chatbot-ui'),
    path('chatbot/', chatbot_query, name='chatbot-query'),
]