from rest_framework import generics
from .serializers import CategorySerializers,VIdeoSerializers,CourseSerializers
from rest_framework.permissions import IsAdminUser,IsAuthenticated
from .models import *


class CategoryList(generics.ListAPIView):
    queryset = Category
    serializer_class = CategorySerializers
    permission_classes = IsAuthenticated

class CategoryCreate(generics.CreateAPIView):
    queryset = Category
    serializer_class = CategorySerializers
    permission_classes = IsAdminUser

class CategoryRetrieveUpdateDestroy(generics.RetrieveUpdateDestroyAPIView):
    queryset = Category
    serializer_class = CategorySerializers
    permission_classes = IsAdminUser




class VideoList(generics.ListAPIView):
    queryset = Video
    serializer_class = VIdeoSerializers
    permission_classes = IsAuthenticated

class VideoCreate(generics.CreateAPIView):
    queryset = Video
    serializer_class = VIdeoSerializers
    permission_classes = IsAdminUser

class VideoRetrieveUpdateDestroy(generics.RetrieveUpdateDestroyAPIView):
    queryset = Video
    serializer_class = VIdeoSerializers
    permission_classes = IsAdminUser




class CourseList(generics.ListAPIView):
    queryset = Course
    serializer_class = CourseSerializers
    permission_classes = IsAuthenticated

class CourseCreate(generics.CreateAPIView):
    queryset = Course
    serializer_class = CourseSerializers
    permission_classes = IsAdminUser

class CourseRetrieveUpdateDestroy(generics.RetrieveUpdateDestroyAPIView):
    queryset = Course
    serializer_class = CourseSerializers
    permission_classes = IsAdminUser
