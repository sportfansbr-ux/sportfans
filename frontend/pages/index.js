import { useEffect, useState } from 'react'

export default function Home() {
  const [products, setProducts] = useState([])
  useEffect(()=>{
    fetch((process.env.NEXT_PUBLIC_API_URL || 'http://localhost:4000') + '/api/products')
      .then(r=>r.json())
      .then(setProducts)
      .catch(()=>{})
  },[])
  return (
    <div className="max-w-6xl mx-auto p-6">
      <header className="flex items-center justify-between mb-8">
        <div className="text-2xl font-bold">Sport<span className="text-green-600">Fans</span></div>
        <nav className="space-x-3 hidden md:block">
          <a>Brasileirão</a><a>Premier League</a><a>La Liga</a>
        </nav>
      </header>

      <h1 className="text-4xl font-extrabold mb-6">Relembre seus times favoritos</h1>

      <section className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
        {products.map(p => (
          <article key={p.id} className="bg-white p-4 rounded shadow">
            <div className="h-48 bg-gray-100 flex items-center justify-center mb-4">
              {p.images && p.images[0] ? (<img src={p.images[0]} alt={p.title} className="h-full object-contain"/>) : 'Imagem'}
            </div>
            <h3 className="font-semibold">{p.title}</h3>
            <div className="text-lg font-bold mt-2">R$ {p.price?.toFixed(2)}</div>
          </article>
        ))}
      </section>
    </div>
  )
}
