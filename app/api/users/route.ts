import { escapeRegex } from '@/app/utils/helpers';
import { NextRequest, NextResponse } from 'next/server';
import User from '@/app/models/User';
import { readPaging } from '@/app/lib/request';
import { getActiveUser } from '@/app/lib/session';
import { adminRequired, managedUserFields, statusFilters, toManagedUser } from '@/app/lib/userAdmin';


// Admin only: accounts, newest first, with a search on name and username.
// `status` is active or deactivated; without it, both are listed.
export async function GET(request: NextRequest) {
  try {
    const admin = await getActiveUser(request);
    if (!admin?.isAdmin) return adminRequired(admin);

    const searchParams = request.nextUrl.searchParams;
    const { page, limit } = readPaging(searchParams);
    const query = (searchParams.get('query') || '').trim().slice(0, 50);

    const pattern = { $regex: escapeRegex(query), $options: 'i' };
    const status = searchParams.get('status') || '';
    const filter = {
      ...(Object.hasOwn(statusFilters, status) ? statusFilters[status] : {}),
      ...(query ? { $or: [{ username: pattern }, { name: pattern }] } : {}),
    };

    const [users, total] = await Promise.all([
      User.find(filter)
        .select(managedUserFields)
        .sort({ createdAt: -1, _id: -1 })
        .skip((page - 1) * limit)
        .limit(limit)
        .lean(),
      User.countDocuments(filter),
    ]);

    return NextResponse.json({
      success: true,
      data: users.map(toManagedUser),
      pagination: { total, page, limit, pages: Math.ceil(total / limit) },
    });
  } catch (error) {
    console.error('Error fetching users:', error);
    return NextResponse.json({ success: false, error: 'Internal server error' }, { status: 500 });
  }
}
