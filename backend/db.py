import json
import os
from bson import ObjectId

DB_FILE = os.path.join(os.path.dirname(os.path.abspath(__file__)), 'database.json')

class DummyInsertResult:
    def __init__(self, inserted_id):
        self.inserted_id = inserted_id

class DummyDeleteResult:
    def __init__(self, count):
        self.deleted_count = count

class JSONCollection:
    def __init__(self, name):
        self.name = name
        self.data = self._load_data()

    def _load_data(self):
        if not os.path.exists(DB_FILE):
            return []
        try:
            with open(DB_FILE, 'r') as f:
                db_data = json.load(f)
                coll_data = db_data.get(self.name, [])
                # Convert string _id back to ObjectId for compatibility
                for item in coll_data:
                    if '_id' in item and isinstance(item['_id'], str):
                        item['_id'] = ObjectId(item['_id'])
                return coll_data
        except:
            return []

    def _save_data(self):
        db_data = {}
        if os.path.exists(DB_FILE):
            try:
                with open(DB_FILE, 'r') as f:
                    db_data = json.load(f)
            except:
                pass
        
        # Serialize ObjectIds back to string for JSON storage
        serialized_data = []
        for item in self.data:
            new_item = item.copy()
            if '_id' in new_item and isinstance(new_item['_id'], ObjectId):
                new_item['_id'] = str(new_item['_id'])
            serialized_data.append(new_item)
            
        db_data[self.name] = serialized_data
        
        with open(DB_FILE, 'w') as f:
            json.dump(db_data, f, indent=4)

    def find(self, query={}):
        results = []
        for item in self.data:
            match = True
            for k, v in query.items():
                if item.get(k) != v:
                    match = False
                    break
            if match:
                results.append(item.copy())
        return results

    def find_one(self, query={}):
        res = self.find(query)
        return res[0] if res else None

    def insert_one(self, doc):
        doc = doc.copy()
        if '_id' not in doc:
            doc['_id'] = ObjectId()
        self.data.append(doc)
        self._save_data()
        return DummyInsertResult(doc['_id'])

    def insert_many(self, docs):
        ids = []
        for doc in docs:
            d = doc.copy()
            if '_id' not in d:
                d['_id'] = ObjectId()
            self.data.append(d)
            ids.append(d['_id'])
        self._save_data()
        return ids

    def delete_one(self, query):
        initial_len = len(self.data)
        for i, item in enumerate(self.data):
             match = True
             for k, v in query.items():
                 if item.get(k) != v:
                     match = False
                     break
             if match:
                 del self.data[i]
                 break
        deleted_count = initial_len - len(self.data)
        if deleted_count > 0:
            self._save_data()
        return DummyDeleteResult(deleted_count)

    def update_one(self, query, update_data):
        modified_count = 0
        matched_count = 0
        for i, item in enumerate(self.data):
             match = True
             for k, v in query.items():
                 if item.get(k) != v:
                     match = False
                     break
             if match:
                 matched_count = 1
                 if '$set' in update_data:
                     for update_k, update_v in update_data['$set'].items():
                         if item.get(update_k) != update_v:
                             item[update_k] = update_v
                             modified_count = 1
                 break
        if modified_count > 0:
            self._save_data()
            
        class DummyUpdateResult:
            def __init__(self, m, mt):
                self.modified_count = m
                self.matched_count = mt
        return DummyUpdateResult(modified_count, matched_count)

    def count_documents(self, query={}):
        return len(self.find(query))

class JSONDatabase:
    def __init__(self):
         self.patients = JSONCollection("patients")
         self.reports = JSONCollection("reports")
         self.appointments = JSONCollection("appointments")
         self.doctors = JSONCollection("doctors")
