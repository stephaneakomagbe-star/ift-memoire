import getpass, sys
sys.path.insert(0, ".")
from app.core.security import hash_password

print(hash_password(getpass.getpass("Mot de passe administrateur : ")))
