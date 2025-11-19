import requests
import time

# The URL of your K1 Arena Backend
API_URL = "http://127.0.0.1:8000/mark-attendance"

def simulate_scanner():
    print("--- K1 Arena Biometric Scanner (Simulation) ---")
    print("Waiting for finger...")

    while True:
        # We simulate scanning a finger by typing the ID manually
        bio_id = input("\n[SCANNER] Enter Biometric ID (or 'q' to quit): ")
        
        if bio_id.lower() == 'q':
            break
            
        if not bio_id:
            continue

        print("Processing...")
        
        try:
            # Send the ID to the Backend
            payload = {"biometric_id": bio_id}
            response = requests.post(API_URL, json=payload)
            
            if response.status_code == 200:
                data = response.json()
                print(f"✅ ACCESS GRANTED: {data['message']}")
                # In real life, this would trigger the green light on the gate
            elif response.status_code == 403:
                 print(f"❌ ACCESS DENIED: {response.json()['detail']}")
                 # Trigger red light/buzzer
            else:
                print(f"⚠️ ERROR: {response.json().get('detail', 'Unknown Error')}")
                
        except Exception as e:
            print(f"Connection Error: {e}")

if __name__ == "__main__":
    simulate_scanner()