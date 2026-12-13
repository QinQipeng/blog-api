import 'server-only'
import { getUser } from '@/lib/dal'

export async function getCurrentUserDTO() {
  const {password, ...currentUser} = (await getUser()).user;
  return currentUser
}