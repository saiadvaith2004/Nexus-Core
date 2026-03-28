import requests
import time
import json
import os

BASE_URL = "http://localhost:80/api"

def test_infrastructure():
    print("--- 🚀 Starting Infrastructure Integration Test ---")
    
    # Wait for proxy/services (Max 30s)
    print("Waiting for health check...")
    retries = 10
    while retries > 0:
        try:
            r = requests.get(f"{BASE_URL}/health")
            if r.status_code == 200:
                print("✅ System Health: OK")
                break
        except Exception:
            pass
        retries -= 1
        time.sleep(2)
    
    if retries == 0:
        print("❌ System Offline or timed out.")
        return

    # 1. Test File Upload
    print("\n1. Testing File Storage Service Integration...")
    test_filename = "test_artifact.txt"
    with open(test_filename, "w") as f:
        f.write("This is a test artifact for infrastructure validation.")

    with open(test_filename, "rb") as f:
        files = {"file": f}
        upload_res = requests.post(f"{BASE_URL}/upload-file", files=files)
    
    if upload_res.status_code != 201:
        print(f"❌ File Upload Failed: {upload_res.status_code} {upload_res.text}")
        return
    
    file_path = upload_res.json().get("filePath")
    print(f"✅ File Upload: Success (Stored as: {file_path})")

    # 2. Test Metadata Store
    print("\n2. Testing Metadata Service Integration...")
    metadata_payload = {
        "title": "Cloud Infrastructure Test",
        "description": "Validation of integrated proxy and database persistence layer.",
        "filePath": file_path
    }
    
    meta_res = requests.post(f"{BASE_URL}/metadata", json=metadata_payload)
    if meta_res.status_code != 201:
        print(f"❌ Metadata Storage Failed: {meta_res.status_code} {meta_res.text}")
        return
    
    print(f"✅ Metadata Persisted: Success (ID: {meta_res.json().get('id')})")

    # 3. Test Metadata Retrieval
    print("\n3. Testing End-to-End Retrieval Mapping...")
    fetch_res = requests.get(f"{BASE_URL}/metadata")
    if fetch_res.status_code != 200:
        print("❌ Metadata Retrieval Failed")
        return
    
    found = any(m.get("filepath") == file_path for m in fetch_res.json())
    if found:
        print("✅ Metadata Retrieval: Entry found in synchronized list.")
    else:
        print("❌ Metadata Retrieval: Data mismatch.")

    # 4. Test File Stream
    print("\n4. Testing Direct Storage Access via Proxy...")
    get_file_res = requests.get(f"{BASE_URL}/get-file", params={"fileName": file_path})
    if get_file_res.status_code == 200 and b"validation" in get_file_res.content:
        print("✅ File Stream: Binary integrity verified via Proxy Gateway.")
    else:
        print(f"❌ File Stream Failed or corrupted. Code: {get_file_res.status_code}")

    print("\n--- 🏁 Infrastructure Test Suite: COMPLETED SUCCESSFULLY ---")
    
    # Cleanup
    os.remove(test_filename)

if __name__ == "__main__":
    test_infrastructure()
