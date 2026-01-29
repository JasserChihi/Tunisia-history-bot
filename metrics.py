from pymongo import MongoClient

client = MongoClient("mongodb://localhost:27017/")
db = client["history_db"]
col = db["chat_logs"]

temps_moyen = col.aggregate([
    {"$group": {"_id": None, "avg_lat": {"$avg": "$latency"}}}
])
res_temps = list(temps_moyen)
latence = round(res_temps[0]['avg_lat'], 2) if res_temps else 0

total = col.count_documents({})
histoire = col.count_documents({"mode": "expert_histoire"})
general = col.count_documents({"mode": "discussion_generale"})

print(f"--- RÉSULTATS RÉELS ---")
print(f"📊 Nombre de tests : {total}")
print(f"⏱️ Latence moyenne : {latence} secondes")
print(f"🧠 Mode Histoire : {histoire} fois")
print(f"🗣️ Mode Général : {general} fois")