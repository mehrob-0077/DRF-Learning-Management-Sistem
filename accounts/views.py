from drf_spectacular.utils import extend_schema
from rest_framework import status
from django.contrib.auth import authenticate
from rest_framework.response import Response
from rest_framework.permissions import AllowAny
from rest_framework.decorators import api_view,permission_classes
from rest_framework_simplejwt.tokens import RefreshToken
from rest_framework_simplejwt.exceptions import TokenError
from .serializers import RegisterSerializer
from rest_framework.permissions import IsAuthenticated
from rest_framework_simplejwt.serializers import TokenRefreshSerializer,TokenObtainPairSerializer
from .serializers import UserSerializer
from lms.models import Course
from lms.serializers import CourseSerializers

@extend_schema(request=RegisterSerializer, responses={201: dict})
@api_view(['POST'])
@permission_classes([AllowAny])
def register_view(request):
    serializer = RegisterSerializer(data=request.data) 
    serializer.is_valid(raise_exception=True)
    serializer.save()
    return Response({'message':"Regiser succesfull!"},status=status.HTTP_201_CREATED)


@extend_schema(request=TokenObtainPairSerializer, responses={200: TokenObtainPairSerializer})
@api_view(['POST'])
@permission_classes([AllowAny])
def login_view(request):
    username = request.data.get('username')
    password = request.data.get('password')

    if not username or not password:
        return Response({'message': 'Username and password are required.'}, status=status.HTTP_400_BAD_REQUEST)
    
    user = authenticate(request, username=username, password=password)
    if user is not None:
        refresh = RefreshToken.for_user(user)
        return Response({'refresh': str(refresh), 'access': str(refresh.access_token)})
    return Response({'message': 'Username or password is incorrect.'}, status=status.HTTP_401_UNAUTHORIZED)


@api_view(['POST'])
def refresh_view(request):
    serializer = TokenRefreshSerializer(data=request.data)
    serializer.is_valid(raise_exception=True)
    return Response(serializer.validated_data, status=status.HTTP_200_OK)

    

@api_view(['POST'])
def logout_view(request):
    refresh = request.data.get('refresh')
    if not refresh:
        return Response({'error': 'Refresh token required'}, status=status.HTTP_400_BAD_REQUEST)
    try:
        token = RefreshToken(refresh)
        token.blacklist()
    except TokenError:
        return Response({'error': 'Invalid or expired refresh token'}, status=status.HTTP_400_BAD_REQUEST)
    return Response({'message': 'Logged out successfully!'})


@api_view(["GET"])
@permission_classes([IsAuthenticated])
def profile_view(request):
    data = UserSerializer(request.user).data
    courses = Course.objects.filter(author=request.user)
    data["created_courses"] = CourseSerializers(courses,many=True).data

    return Response(data)






    

