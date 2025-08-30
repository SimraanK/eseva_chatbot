from django.contrib import admin

# Register your models here.
from .models import Kendra
from .models import ChatQA

admin.site.register(ChatQA)


admin.site.register(Kendra)
