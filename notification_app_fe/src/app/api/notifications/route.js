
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

export async function GET(request) {
  try {
    const { searchParams } = new URL(request.url);
    const params = {
      limit: Math.min(parseInt(searchParams.get('limit') || 10), 10),
      page: searchParams.get('page') || 1,
    };
    const type = searchParams.get('notification_type');
    if (type) params.notification_type = type;

    const token = await getToken();
    const res = await axios.get(
      'http://20.207.122.201/evaluation-service/notifications',
      { headers: { Authorization: `Bearer ${token}` }, params }
    );
    return NextResponse.json(res.data);
  } catch (err) {
    console.error('[API/notifications]', err.message);
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}
