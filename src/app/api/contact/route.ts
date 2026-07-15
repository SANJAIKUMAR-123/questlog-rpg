import { NextResponse } from 'next/server';
import { getDb, saveDb, ContactSubmission } from '@/lib/db';

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const { name, email, category, message } = body;

    if (!name || !email || !category || !message) {
      return NextResponse.json({ error: 'All fields are required' }, { status: 400 });
    }

    // Quick regex validation
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
      return NextResponse.json({ error: 'Invalid email address' }, { status: 400 });
    }

    const db = getDb();
    
    const newSubmission: ContactSubmission = {
      id: Math.random().toString(36).substr(2, 9),
      name,
      email,
      category,
      message,
      timestamp: new Date().toISOString(),
    };

    db.contacts.push(newSubmission);
    saveDb(db);

    return NextResponse.json({
      success: true,
      message: 'Feedback received! The guild master has been notified.',
      submission: newSubmission,
    });
  } catch (err) {
    console.error('Error submitting contact form:', err);
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
  }
}
