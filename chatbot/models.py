from django.db import models

# Create your models here.

class Kendra(models.Model):
    name = models.CharField(max_length=200)
    address = models.CharField(max_length=200)
    latitude = models.FloatField()
    longitude = models.FloatField()
    services = models.TextField(help_text="seperated by comma , ")
    timings = models.CharField(max_length=100, blank=True, null=True, help_text="e.g. 9:00 AM to 6:00 PM, Mon to Sat")

    def __str__(self):
        return self.name
    
    
class ChatQA(models.Model):
    question = models.CharField(max_length=255)
    answer = models.TextField()

    def __str__(self):
        return self.question
