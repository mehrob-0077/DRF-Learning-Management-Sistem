from django.urls import path
from .views import *

urlpatterns = [
    path('category/',CategoryList.as_view()),
    path('category/create/',CategoryCreate.as_view()),
    path('category/<int:pk>/',CategoryRetrieveUpdateDestroy.as_view()),

    path('video/',VideoList.as_view()),
    path('video/create',VideoCreate.as_view()),
    path('video/<int:pk>/',VideoRetrieveUpdateDestroy.as_view()),

    path('course/',CourseList.as_view()),
    path('course/create',CourseCreate.as_view()),
    path('course/<int:pk>/',CourseRetrieveUpdateDestroy.as_view()),

]
