'use server'

// ============= Server Functions for Debugging and Testing Purposes =============
export async function logFormInput(formData: FormData) {
  console.log(formData)
}

export async function testConnection() {
  if (process.env.API_URL === undefined) {
    alert("Warning: API url not defined!")
    return
  }
  const res = await fetch(`${process.env.API_URL}/test?site=Author` as string, {
    method: "GET",
    headers: {
      "Content-Type": "application/json",
    },
  });
  return await res.json();
}