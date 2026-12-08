export async function api(path,{token,method='GET',body,signal}={}) {
  const response = await fetch(import.meta.env.VITE_API_URL+path,{method,signal,
    headers:{...(token && {Authorization:'Bearer '+token}),...(body && {'Content-Type':'application/json'})},
    body:body && JSON.stringify(body)})
  const data = await response.json()
  if (!response.ok) throw Object.assign(new Error(data.message),{status:response.status})
  return data
}
