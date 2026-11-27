from rest_framework import serializers
from .models import *

class CategorySerializers(serializers.ModelSerializer):
    model = Category
    fields = ['name']
    