from rest_framework import serializers
from .models import *

class CategorySerializers(serializers.ModelSerializer):
    class Meta:
        model = Category
        fields = ['id','name','is_active']


class VIdeoSerializers(serializers.ModelSerializer):
    class Meta:
        model = Video
        fields = ['id','name','video','is_active']


class CourseSerializers(serializers.ModelSerializer):
    class Meta:
        model = Course
        fields = ['name','description','author','category','video','price','is_active']


class CourseCreateSerializer(CourseSerializers):
    class Meta(CourseSerializers.Meta):
        read_only_fields = ['author']
