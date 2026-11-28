from rest_framework import generics
from .serializers import CategorySerializers,VIdeoSerializers,CourseSerializers,CourseCreateSerializer
from rest_framework.permissions import IsAdminUser,IsAuthenticated,AllowAny
from .models import *


class CategoryList(generics.ListAPIView):
    queryset = Category.objects.all()
    serializer_class = CategorySerializers
    permission_classes = [IsAuthenticated]

class CategoryCreate(generics.CreateAPIView):
    queryset = Category.objects.all()
    serializer_class = CategorySerializers
    permission_classes = [IsAdminUser]

class CategoryRetrieveUpdateDestroy(generics.RetrieveUpdateDestroyAPIView):
    queryset = Category.objects.all()
    serializer_class = CategorySerializers
    permission_classes = [IsAdminUser]




class VideoList(generics.ListAPIView):
    queryset = Video.objects.all()
    serializer_class = VIdeoSerializers
    permission_classes = [IsAuthenticated]

class VideoCreate(generics.CreateAPIView):
    queryset = Video.objects.all()
    serializer_class = VIdeoSerializers
    permission_classes = [IsAdminUser]

class VideoRetrieveUpdateDestroy(generics.RetrieveUpdateDestroyAPIView):
    queryset = Video.objects.all()
    serializer_class = VIdeoSerializers
    permission_classes = [IsAdminUser]




class CourseList(generics.ListAPIView):
    queryset = Course.objects.all()
    serializer_class = CourseSerializers
    permission_classes = [AllowAny]

class CourseCreate(generics.CreateAPIView):
    queryset = Course.objects.all()
    serializer_class = CourseCreateSerializer
    permission_classes = [IsAuthenticated]

    def perform_create(self,serializer):
        serializer.save(author=self.request.user)

class CourseRetrieveUpdateDestroy(generics.RetrieveUpdateDestroyAPIView):
    queryset = Course.objects.all()
    serializer_class = CourseSerializers
    permission_classes = [IsAdminUser]
