from app.db.database import SessionLocal
from app.models.role import Role

db = SessionLocal()

existing = db.query(Role).count()
if existing == 0:
    customer = Role(name="customer")
    admin = Role(name="admin")
    db.add_all([customer, admin])
    db.commit()
    print("✅ تم إضافة الأدوار: customer, admin")
else:
    print("⚠️ الجدول فيه بيانات بالفعل، لم يتم إضافة شيء")

db.close()