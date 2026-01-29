from flask import Flask, request, jsonify
from flask_cors import CORS
from langchain_chroma import Chroma
from langchain_ollama import OllamaEmbeddings, ChatOllama
from langchain_classic.chains.retrieval_qa.base import RetrievalQA
from langchain_core.prompts import PromptTemplate
from langchain_community.retrievers import BM25Retriever
from langchain_classic.retrievers import EnsembleRetriever
from langchain_core.documents import Document
from pymongo import MongoClient
from datetime import datetime
import unicodedata
import time

app = Flask(__name__)
CORS(app)

MONGO_URI = "mongodb://localhost:27017/"
try:
    client = MongoClient(MONGO_URI, serverSelectionTimeoutMS=2000)
    db = client["history_db"]
    collection = db["chat_logs"]
    client.server_info()
    print("✅ Connecté à MongoDB (Historique activé) !")
    mongo_active = True
except Exception as e:
    print(f"⚠️ MongoDB non détecté ({e}). L'historique ne sera pas sauvegardé.")
    mongo_active = False

PERSIST_DIRECTORY = "./chroma_db"
MODEL_NAME = "nomic-embed-text"
LLM_MODEL = "qwen2.5:3b"

print("⏳ Chargement du cerveau Vectoriel (ChromaDB)...")
embeddings = OllamaEmbeddings(model=MODEL_NAME)
vector_store = Chroma(persist_directory=PERSIST_DIRECTORY, embedding_function=embeddings)
chroma_retriever = vector_store.as_retriever(search_kwargs={"k": 3})
print("✅ Recherche Vectorielle activée !")

print("⏳ Initialisation de la recherche par Mots-clés (BM25)...")
try:
    all_data = vector_store.get()
    texts = all_data['documents']
    metadatas = all_data['metadatas']

    docs_for_bm25 = []
    for i in range(len(texts)):
        if texts[i]:
            docs_for_bm25.append(Document(page_content=texts[i], metadata=metadatas[i]))

    if docs_for_bm25:
        bm25_retriever = BM25Retriever.from_documents(docs_for_bm25)
        bm25_retriever.k = 3
        print("⚡ Fusion des moteurs (Hybrid RAG)...")
        hybrid_retriever = EnsembleRetriever(
            retrievers=[chroma_retriever, bm25_retriever],
            weights=[0.5, 0.5]
        )
        final_retriever = hybrid_retriever
        print("✅ MODE HYBRID RAG ACTIVÉ (Technique validée !)")
    else:
        print("⚠️ Pas de documents pour BM25, passage en mode simple.")
        final_retriever = chroma_retriever

except Exception as e:
    print(f"⚠️ Erreur init BM25 ({e}), passage en RAG simple.")
    final_retriever = chroma_retriever

custom_prompt_template = """Tu es un assistant historien expert sur la Tunisie.

Voici les documents de référence consultés (CONTEXTE) :
{context}

QUESTION : 
{question}

CONSIGNE DE RÉPONSE :
1. **Synthèse Intelligente** : Utilise le CONTEXTE comme base. Si l'information s'y trouve, utilise-la.
2. **Complément Invisible** : Si le contexte est incomplet (ex: il manque une date précise ou un nom), utilise tes propres connaissances pour combler les trous **sans le mentionner explicitement**. 
   -> Ne dis PAS "Ce n'est pas dans le texte".
   -> Donne la réponse directe et complète comme si c'était une évidence.
3. **Véracité** : Ne jamais inventer. Si l'information n'existe nulle part (ni dans le texte, ni dans l'histoire réelle), dis simplement que l'information n'est pas disponible.
4. Réponds en français, avec un ton professionnel et pédagogique.

RÉPONSE :"""

PROMPT = PromptTemplate(template=custom_prompt_template, input_variables=["context", "question"])

llm = ChatOllama(model=LLM_MODEL, temperature=0.3, num_ctx=4096)

qa_chain = RetrievalQA.from_chain_type(
    llm=llm,
    chain_type="stuff",
    retriever=final_retriever,
    return_source_documents=True,
    chain_type_kwargs={"prompt": PROMPT}
)


def remove_accents(input_str):
    """Enlève les accents pour comparer 'révolution' et 'revolution'"""
    nfkd_form = unicodedata.normalize('NFKD', input_str)
    return "".join([c for c in nfkd_form if not unicodedata.combining(c)])

def classifier_intention(question):
    """
    Décide si la question est HISTOIRE ou GENERAL.
    Optimisation : Liste exhaustive + Normalisation textuelle.
    """
    q_clean = remove_accents(question.lower())

    mots_generaux = [
        "bonjour", "salut", "ca va", "merci", "au revoir", "coucou", "wesh",
        "code", "python", "java", "script", "fonction", "programme", "bug", "api",
        "ordinateur", "clavier", "ecran", "internet", "wifi",
        "recette", "cuisine", "manger", "pizza", "makloub",
        "blague", "poeme", "meteo", "temps", "soleil", "pluie",
        "monde", "france", "usa", "europe", "chine", "russie",
        "tu es qui", "ton nom", "aide", "help", "systeme", "quitter"
    ]

    if any(mot in q_clean for mot in mots_generaux):
        print(f"⚡ Routeur : Mode GENERAL détecté (Mot clé trouvé)")
        return "GENERAL"

    mots_histoire = [
        "materi", "bourguiba", "habib", "ben ali", "zaba", "leila", "trabelsi",
        "bey", "moncef", "lamine", "husseinite", "pacha", "dey",
        "hannibal", "amilcar", "barca", "didon", "elissa", "jugurtha", "massinissa",
        "hached", "farhat", "thaalbi", "matri", "chenik", "guiga", "sfar",
        "kais", "saied", "ghannouchi", "ennaceur", "essebsi", "bce", "marzouki",
        "mechichi", "bouden", "chahed", "essid", "larayedh", "jebali", "gammoudi",
        "ibn khaldoun", "khereddine", "aziz", "thameur", "chaker",

        "tunisie", "tunis", "ifriqiya", "maghreb",
        "bardo", "carthage", "kasbah", "carthagene",
        "kairouan", "sfax", "sousse", "bizerte", "gabes", "gafsa", "jerba", "djerba",
        "monastir", "mahdia", "el jem", "dougga", "utique", "bullaregia", "sbeitla",
        "hammamet", "nabeul", "zaghouan", "beja", "kef", "jendouba", "siliana",
        "sidi bouzid", "kasserine", "tataouine", "medenine", "zarzis", "tozeur", "kebili",
        "radès", "goulette", "marsa", "manouba", "ariana", "ben arous",

        "independance", "protectorat", "colonisation", "guerre", "bataille",
        "revolution", "jasmin", "14 janvier", "2011", "20 mars", "1956",
        "1881", "1987", "7 novembre", "25 juillet", "2024", "1938", "9 avril",
        "emeute", "pain", "jeudi noir", "syndicat", "greve", "manifestation",
        "crise", "covid", "attentat", "bizerte", "sakiet",

        "destour", "neo-destour", "rcd", "nahdha", "parti", "ugtt", "utica", "isie",
        "constitution", "president", "ministre", "gouvernement", "parlement", "arp",
        "election", "referendum", "decret", "loi", "droit", "liberte", "democratie",
        "regime", "dictature", "republique", "royaume", "dynastie",
        "fellaga", "youssefiste", "militant", "resistance", "martyr",

        "romain", "punique", "ottoman", "francais", "arabe", "berbere", "amazigh",
        "vandale", "byzantin", "fatimide", "hafside", "aghlabide", "turc",
        "islam", "musulman", "juif", "chretien", "mosquee", "zitouna", "kribi",
        "sadiki", "college", "lycee", "medina", "ribat", "souk"
    ]

    for mot in mots_histoire:
        if mot in q_clean:
            print(f"⚡ Routeur : Mode HISTOIRE détecté (Mot: '{mot}')")
            return "HISTOIRE"

    print("🤔 Routeur : Cas ambigu... Appel à l'IA (2-3 sec)...")

    router_prompt = f"""Classification binaire stricte.
    Sujet : Histoire, Géographie, Politique ou Société de la Tunisie = HISTOIRE.
    Sujet : Discussion banale, Code, Tech, Monde = GENERAL.

    Question: "{question}"

    Réponds uniquement par le mot : HISTOIRE ou GENERAL."""

    try:
        response = llm.invoke(router_prompt)
        decision = response.content.strip().upper()

        if "HISTOIRE" in decision: return "HISTOIRE"
        if "GENERAL" in decision: return "GENERAL"

        return "HISTOIRE"
    except:
        return "HISTOIRE"


@app.route('/')
def home():
    return "Serveur Python Intelligent (Router + RAG) En ligne"


@app.route('/chat', methods=['POST'])
def chat():
    start_time = time.time()
    data = request.json
    question = data.get('message') or data.get('question')

    if not question:
        return jsonify({"error": "Question vide"}), 400

    print(f"\n❓ Question reçue : {question}")

    intention = classifier_intention(question)
    print(f"🚦 Décision de l'IA : {intention}")

    answer = ""
    sources_list = []
    mode_utilise = ""

    try:
        if intention == "HISTOIRE":
            mode_utilise = "expert_histoire"
            result = qa_chain.invoke({"query": question})
            answer = result["result"]
            source_docs = result["source_documents"]

            seen_sources = set()
            for doc in source_docs:
                nom_source = doc.metadata.get("source", "Inconnu")
                page_num = doc.metadata.get("page", 0) + 1
                unique_key = f"{nom_source}-{page_num}"
                if unique_key not in seen_sources:
                    sources_list.append({"file": nom_source, "page": page_num})
                    seen_sources.add(unique_key)

        else:
            mode_utilise = "discussion_generale"
            sys_prompt = "Tu es un assistant utile et sympathique. Réponds en français. "
            response_obj = llm.invoke(sys_prompt + question)
            answer = response_obj.content
            sources_list = []

        duration = round(time.time() - start_time, 2)

        if mongo_active:
            try:
                collection.insert_one({
                    "question": question,
                    "answer": answer,
                    "sources": [s["file"] for s in sources_list],
                    "mode": mode_utilise,
                    "latency": duration,
                    "timestamp": datetime.now()
                })
            except Exception as e:
                print(f"⚠️ Erreur Mongo: {e}")

        return jsonify({
            "answer": answer,
            "sources": sources_list,
            "latency": duration,
            "mode": mode_utilise
        })

    except Exception as e:
        print(f"❌ Erreur : {e}")
        return jsonify({"error": str(e)}), 500

@app.route('/inspect', methods=['GET'])
def inspect_db():
    """
    Permet de voir les statistiques de la base et 5 documents au hasard.
    Utile pour vérifier que l'ingestion a fonctionné sans ouvrir Python.
    """
    try:
        collection_chroma = vector_store._collection
        count = collection_chroma.count()

        data = vector_store.get(limit=5)

        sample_docs = []
        for i in range(len(data['ids'])):
            sample_docs.append({
                "id": data['ids'][i],
                "source": data['metadatas'][i].get('source', 'Inconnu'),
                "page": data['metadatas'][i].get('page_label', '?'),
                "content_preview": data['documents'][i][:200] + "..."
            })

        return jsonify({
            "status": "online",
            "total_chunks": count,
            "sample_data": sample_docs
        })

    except Exception as e:
        return jsonify({"error": str(e)}), 500


if __name__ == '__main__':
    print("🚀 Serveur Full Stack (Router IA + RAG) lancé sur le port 5000...")
    app.run(host='0.0.0.0', port=5000, debug=True)