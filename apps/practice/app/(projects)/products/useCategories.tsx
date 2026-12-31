import { useEffect, useState } from "react";

const CATEGORIES_URL = "https://dummyjson.com/products/categories";

async function fetchCategories() {
    const response = await fetch(CATEGORIES_URL);

    if (!response.ok) {
        throw new Error("Could not load categories status: "+response.status)
    }

    const data = await response.json();
    return data;
}

export type Category = {
    name: string, // Beauty
    slug: string, // beauty
    url: string, // "https://dummyjson.com/products/category/beauty"
}

export default function useCategories(){
    const [loading, setLoading] = useState(true);
    const [categories, setCategories] = useState<Category[]>([]);
    const [error, setError] = useState<string | null>(null);

    const loadCategories = async () => {
        try {
            const categories = await fetchCategories();
            setCategories(categories)
        } catch (error: unknown) {
            setError(error instanceof Error ? error.message : "Error in categories");
        } finally {
            setLoading(false);
        }
    }
    useEffect(() => {
        loadCategories();
    }, [])

    return { loading, categories, error };
}