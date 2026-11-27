from rest_framework import generics
from .serializers import CategorySerializers
from rest_framework.permissions import AllowAny,IsAdminUser,IsAuthenticated
from .models import *

class CategoryListCreate(generics.ListCreateAPIView):
    queryset = Category
    serializer_class = CategorySerializers
    permission_classes = AllowAny

class CategoryRetrieveUpdateDestroy(generics.RetrieveUpdateDestroyAPIView):
    queryset = Category
    serializer_class = CategorySerializers
    permission_classes = AllowAny