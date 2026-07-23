import { useEffect, useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { customersApi } from '../api/client'
import CustomerForm from '../components/CustomerForm'

export default function CustomerEdit() {
  const { id } = useParams()
  const navigate = useNavigate()
  const isEdit = Boolean(id)
  const [customer, setCustomer] = useState(null)
  const [loading, setLoading] = useState(false)
  const [fetching, setFetching] = useState(isEdit)

  useEffect(() => {
    if (isEdit) {
      customersApi
        .get(id)
        .then((res) => setCustomer(res.data))
        .catch(() => navigate('/customers'))
        .finally(() => setFetching(false))
    }
  }, [id, isEdit, navigate])

  const handleSubmit = async (data) => {
    setLoading(true)
    try {
      if (isEdit) {
        await customersApi.update(id, data)
      } else {
        await customersApi.create(data)
      }
      navigate('/customers')
    } catch (err) {
      const msg = err.response?.data?.detail || 'Operation failed'
      alert(msg)
    } finally {
      setLoading(false)
    }
  }

  if (fetching) {
    return <p className="text-sm text-gray-500">Loading...</p>
  }

  return (
    <div className="mx-auto max-w-2xl">
      <h1 className="mb-6 text-2xl font-bold text-gray-900">
        {isEdit ? 'Edit Customer' : 'Add Customer'}
      </h1>
      <div className="rounded-lg border bg-white p-6 shadow-sm">
        <CustomerForm
          initialData={customer}
          onSubmit={handleSubmit}
          loading={loading}
        />
      </div>
    </div>
  )
}
