import os
import time
import shutil
from langchain_community.document_loaders import PyMuPDFLoader
from langchain_text_splitters import RecursiveCharacterTextSplitter
from langchain_ollama import OllamaEmbeddings
from langchain_chroma import Chroma
from tqdm import tqdm

DOSSIER_PDF = "./data_histoire_tn"
PERSIST_DIRECTORY = "./chroma_db"
MODEL_NAME = "nomic-embed-text"

CHUNK_SIZE = 500
CHUNK_OVERLAP = 100


def nettoyer_metadata_source(nom_fichier):
    """Rend le nom de la source plus lisible pour l'IA"""
    nom = nom_fichier.replace(".pdf", "").replace("_", " ")
    if "HGT" in nom:
        return f"Histoire Générale (HGT) - {nom}"
    if "Personnalités" in nom:
        return "Dictionnaire des Personnalités"
    if "bourguiba" in nom.lower():
        return "Livre sur Bourguiba (Bessis & Belhassan)"
    return nom


def est_fichier_court(nom_fichier):
    """Détecte si c'est un fichier important où on garde TOUT"""
    mots_cles_courts = ["2024", "personn", "resume", "1956", "bourguiba", "bios"]
    for mot in mots_cles_courts:
        if mot.lower() in nom_fichier.lower():
            return True
    return False


def main():
    if os.path.exists(PERSIST_DIRECTORY):
        print(f"🧹 Suppression de l'ancienne base {PERSIST_DIRECTORY}...")
        try:
            shutil.rmtree(PERSIST_DIRECTORY)
            time.sleep(1)
        except Exception as e:
            print(f"⚠️ Erreur suppression : {e}")
            return

    print(f"📂 Lecture des fichiers dans {DOSSIER_PDF}...")
    documents = []

    if not os.path.exists(DOSSIER_PDF):
        os.makedirs(DOSSIER_PDF)
        print(f"❌ Dossier {DOSSIER_PDF} introuvable.")
        return

    fichiers = [f for f in os.listdir(DOSSIER_PDF) if f.endswith(".pdf")]

    for fichier in tqdm(fichiers, desc="Total Fichiers", position=0):
        chemin = os.path.join(DOSSIER_PDF, fichier)
        try:
            loader = PyMuPDFLoader(chemin)
            raw_docs = loader.load()
        except Exception as e:
            print(f"❌ Erreur lecture {fichier}: {e}")
            continue

        is_short_doc = est_fichier_court(fichier)
        docs_utiles = []

        desc_fichier = f"   ↳ {fichier[:20]}..."

        for doc in tqdm(raw_docs, desc=desc_fichier, unit="pg", leave=False, position=1):
            page_num = doc.metadata.get("page", 0) + 1
            text = doc.page_content

            if text.count(".....") > 10 and not is_short_doc:
                continue

            if not is_short_doc and page_num < 8:
                continue

            doc.metadata["source"] = nettoyer_metadata_source(fichier)
            doc.metadata["page_label"] = f"Page {page_num}"

            docs_utiles.append(doc)

        tqdm.write(f"   ✅ {fichier}: {len(docs_utiles)}/{len(raw_docs)} pages gardées.")
        documents.extend(docs_utiles)

    print(f"\n✂️ Découpage en morceaux de {CHUNK_SIZE} caractères...")
    text_splitter = RecursiveCharacterTextSplitter(
        chunk_size=CHUNK_SIZE,
        chunk_overlap=CHUNK_OVERLAP,
        separators=["\n\n", "\n", ". ", " ", ""]
    )

    chunks = text_splitter.split_documents(documents)
    total_chunks = len(chunks)
    print(f"   -> {total_chunks} morceaux prêts.")

    print(f"\n🧠 Création de la mémoire ({MODEL_NAME})...")
    embeddings = OllamaEmbeddings(model=MODEL_NAME)

    vector_store = Chroma(
        embedding_function=embeddings,
        persist_directory=PERSIST_DIRECTORY
    )

    batch_size = 150
    print(f"🔄 Ingestion en cours...")

    start_time = time.time()

    for i in tqdm(range(0, total_chunks, batch_size), desc="Vectorisation DB"):
        batch = chunks[i: i + batch_size]
        try:
            vector_store.add_documents(batch)
        except Exception as e:
            print(f"⚠️ Erreur sur un lot : {e}")
            continue

    end_time = time.time()
    duration = end_time - start_time
    print(f"\n✅ TERMINÉ en {duration / 60:.2f} minutes !")
    print(f"📂 Base sauvegardée dans : {PERSIST_DIRECTORY}")


if __name__ == "__main__":
    main()