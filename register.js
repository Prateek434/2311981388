const details = {
  email: "prateek1388.be23@chitkarauniversity.edu.in",
  name: "prateek malhotra",
  mobileNo: "7696153316",
  githubUsername: "Prateek434",
  rollNo: "2311981388",
  accessCode: "EXfvDp"
};

const clientID = "c5dc8930-b8a3-4d16-ada7-bf3843321900";
const clientSecret = "kubCXydrQJDUvvyX";

async function authenticate() {
  try {
    const authPayload = { ...details, clientID, clientSecret };

    const authResponse = await fetch('http://20.207.122.201/evaluation-service/auth', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(authPayload)
    });

    const authData = await authResponse.json();
    if (authResponse.ok) {
      console.log('Token:', authData.token || authData.access_token || authData);
    } else {
      console.error('Auth failed:', authResponse.status, authData);
    }
  } catch (error) {
    console.error('Error:', error.message);
  }
}

authenticate();
