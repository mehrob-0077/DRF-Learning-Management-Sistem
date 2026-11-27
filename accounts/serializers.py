from rest_framework.serializers import ModelSerializer
from django.contrib.auth.models import User
from rest_framework import serializers

class UserSerializer(ModelSerializer):
    class Meta:
        model = User
        fields = ('id','username','password','password2')

class RegisterSerializer(ModelSerializer):
    password = serializers.CharField(write_only=True)
    password2 = serializers.CharField(write_only=True)

    class Meta:
        model = User
        fields = ('id','username','password','password2')

    def validate(self, data):
        if data["password"] != data["password2"]:
            raise ValueError("Password must be set")
        return data

    def create(self,validate_data):
        validate_data.pop("password2")
        return User.objects.create_user(**validate_data,balance=100)
    
        

