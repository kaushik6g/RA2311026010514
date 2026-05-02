import axios from 'axios';
import { NextResponse } from 'next/server';

let _token = null;
let _expiry = null;

async function getToken() {
  if (_token && _expiry && Date.now() < _expiry) return _token;
  const res = await axios.post(
    'http://20.207.122.201/evaluation-service/auth',
    {
      email: process.env.EMAIL,
      name: process.env.NAME,
      rollNo: process.env.ROLL_NO,
      accessCode: process.env.ACCESS_CODE,
      clientID: process.env.CLIENT_ID,
      clientSecret: process.env.CLIENT_SECRET,
    }
  );
  _token = res.data.access_token;
  _expiry = Date.now() + res.data.expires_in * 1000 - 60000;
  return _token;
}

export async function POST(request) {
  try {
    const body = await request.json();
    const token = await getToken();
    const res = await axios.post(
      'http://20.207.122.201/evaluation-service/logs',
      body,
      { headers: { Authorization: `Bearer ${token}` } }
    );
    return NextResponse.json(res.data);
  } catch (err) {
    console.error('[API/log]', err.message);
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}
