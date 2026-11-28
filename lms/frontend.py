from django.shortcuts import render
from .models import Category


def academy(request):
    categories = Category.objects.filter(course__isnull=False).distinct().order_by('name')
    return render(request, 'academy/index.html', {'categories': categories})
