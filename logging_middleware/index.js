const TOKEN = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJNYXBDbGFpbXMiOnsiYXVkIjoiaHR0cDovLzIwLjI0NC41Ni4xNDQvZXZhbHVhdGlvbi1zZXJ2aWNlIiwiZW1haWwiOiJwcmF0ZWVrMTM4OC5iZTIzQGNoaXRrYXJhdW5pdmVyc2l0eS5lZHUuaW4iLCJleHAiOjE3Nzc5NjQzNjQsImlhdCI6MTc3Nzk2MzQ2NCwiaXNzIjoiQWZmb3JkIE1lZGljYWwgVGVjaG5vbG9naWVzIFByaXZhdGUgTGltaXRlZCIsImp0aSI6IjBhN2E5ZDJiLWEzOWEtNGYzMS05NjRjLTVhNTE0ODgyYzJhNyIsImxvY2FsZSI6ImVuLUlOIiwibmFtZSI6InByYXRlZWsgbWFsaG90cmEiLCJzdWIiOiJjNWRjODkzMC1iOGEzLTRkMTYtYWRhNy1iZjM4NDMzMjE5MDAifSwiZW1haWwiOiJwcmF0ZWVrMTM4OC5iZTIzQGNoaXRrYXJhdW5pdmVyc2l0eS5lZHUuaW4iLCJuYW1lIjoicHJhdGVlayBtYWxob3RyYSIsInJvbGxObyI6IjIzMTE5ODEzODgiLCJhY2Nlc3NDb2RlIjoiRVhmdkRwIiwiY2xpZW50SUQiOiJjNWRjODkzMC1iOGEzLTRkMTYtYWRhNy1iZjM4NDMzMjE5MDAiLCJjbGllbnRTZWNyZXQiOiJrdWJDWHlkclFKRFV2dnlYIn0.ieOShS5WdY57Tlwtpl-I8O2XJ6Cb9VUJUurOryWNkXs';

export async function Log(stack, level, pkg, message) {
  try {
    const payload = {
      stack,
      level,
      package: pkg,
      message
    };

    const response = await fetch('http://20.207.122.201/evaluation-service/logs', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${TOKEN}`
      },
      body: JSON.stringify(payload)
    });

    const color = level === 'error' ? '\x1b[31m' : level === 'warn' ? '\x1b[33m' : '\x1b[32m';
    console.log(`${color}[${level}] [${pkg}] ${message}\x1b[0m`);

    if (!response.ok) {
      console.warn(`Log API returned ${response.status}`);
    }
  } catch (err) {
    console.error('Logging failed:', err.message);
  }
}
