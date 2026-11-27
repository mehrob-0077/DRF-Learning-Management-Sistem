from rest_framework import serializers
from .models import *

class CategorySerializers(serializers.ModelSerializer):
    model = Category
    fields = ['name','is_active']


class VIdeoSerializers(serializers.ModelSerializer):
    model = Video
    fields = ['name','video','is_active']


class CourseSerializers(serializers.ModelSerializer):
    model = Video
    fields = ['name','description','author','category','video','price','is_active']