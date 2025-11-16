import { useRouter } from 'next/router'
import { useEffect, useState } from 'react'
export default function Product() {
  const router = useRouter();
  const { slug } = router.query;
  const [p, setP] = useState(null);
  useEffect(()=>{
    if(!slug) return;
    fetch((process.env.NEXT_PUBLIC_API_URL || 'http://localhost:4000') + '/api/products?slug=' + encodeURIComponent(slug))
      .then(r=>r.json()).then(arr=>setP(arr[0]||null)).catch(()=>{})
  },[slug])
  if(!p) return <div className="p-6">Carregando...</div>;
  return (
    <div className="max-w-4xl mx-auto p-6 bg-white rounded shadow">
      <h1 className="text-2xl font-bold">{p.title}</h1>
      <div className="mt-4">R$ {p.price?.toFixed(2)}</div>
      <p className="mt-4">{p.description}</p>
    </div>
  )
}
