export type Customer = {
    id: string
    name: string
    email: string
    phone: string
    totalSales: number
    address: {
        street1: string
        street2: string
        city: string
        state: string
        country: string
        zip: string
    }
}

export const initialCustomers: Customer[] = [
    {
        id: "1",
        name: "Eric Smith",
        email: "eric@odoo.com",
        phone: "+91 9898989898",
        totalSales: 2000,
        address: { street1: "St, 1", street2: "", city: "Gandhinagar", state: "Gujarat", country: "India", zip: "382010" }
    },
    {
        id: "2",
        name: "Eric",
        email: "eric@odoo.com",
        phone: "+91 9898989898",
        totalSales: 2000,
        address: { street1: "", street2: "", city: "", state: "", country: "", zip: "" }
    },
    {
        id: "3",
        name: "Eric",
        email: "eric@odoo.com",
        phone: "+91 9898989898",
        totalSales: 2000,
        address: { street1: "", street2: "", city: "", state: "", country: "", zip: "" }
    },
]

export const addCustomer = (customer: Omit<Customer, "id" | "totalSales"> & { totalSales?: number }) => {
    const newCustomer: Customer = {
        ...customer,
        id: Math.random().toString(36).substr(2, 9),
        totalSales: customer.totalSales || 0
    }
    initialCustomers.unshift(newCustomer) // Add to top
    return newCustomer
}
