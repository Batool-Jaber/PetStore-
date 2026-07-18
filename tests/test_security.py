from app.core.security import hash_password, verify_password, create_access_token

hashed = hash_password("MyTestPassword123")
print("الهاش:", hashed)

is_correct = verify_password("MyTestPassword123", hashed)
print("التطابق صحيح:", is_correct)

is_wrong = verify_password("WrongPassword", hashed)
print("التطابق مع باسورد غلط:", is_wrong)
