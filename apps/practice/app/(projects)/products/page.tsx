'use client';
import { useProducts } from './useProducts';
import type { Product } from './useProducts';
import styles from './styles.module.css';
import { useState, useEffect } from "react";
import useCategories, { Category } from './useCategories';

const PAGE_SIZE = 6;

type ProductRequest = {
    page: number,
    query: string,
    selectedCategories: string[]
}

export default function Page() {
    const [searchText, setSearchText] = useState('');
    const [productRequest, setProductRequest] = useState<ProductRequest>({
        page: 1,
        query: "",
        selectedCategories: []
    });

    const { page, query } = productRequest;

    const { products, loading, error } = useProducts();
    const { 
        categories, 
        loading: categoriesLoading, 
        error: categoriesError 
    } = useCategories();

    // Derived on every render from the full list + the request: nothing extra stored in state.
    const filteredProducts = filterProducts(products, productRequest);
    const totalPages = Math.ceil(filteredProducts.length / PAGE_SIZE);
    const visibleProducts = filteredProducts.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE);
    
    useEffect(() => {
        const nextQuery = searchText.trim();

        if(nextQuery === query) return;

        const timer = setTimeout(() => {
            setProductRequest(current => ({ ...current, page: 1, query: nextQuery }))
        }, 350)

        return () => clearTimeout(timer);
    }, [searchText, query])

    let content;

    const toggleCategory = (slug: string) => {
        setProductRequest(current => {
            const isSelected = current.selectedCategories.includes(slug);

            return {
                ...current,
                page: 1,
                selectedCategories: isSelected
                    ? current.selectedCategories.filter(selected => selected !== slug)
                    : [...current.selectedCategories, slug]
            };
        });
    }

    if (loading) {
        content = <p role='status'>Loading Products...</p>
    } else if (error) {
        content = <p role='alert'>{error}</p>
    } else if (visibleProducts.length === 0) {
        content = <p>No products found.</p>
    } else {
        content = (
            <ul className={styles.productGrid}>
                {visibleProducts.map((product: Product) => (
                    <li key={product.id} className={styles.productCard}>
                        <h2>{product.title}</h2>
                        <p>${product.price.toFixed(2)}</p>
                    </li>
                ))}
            </ul>
        )
    }
    return (
        <main className={styles.catalog}>
            <h1>Products</h1>
            <ProductSearch 
                value={searchText}
                onChange={setSearchText}
            />
            {!categoriesLoading && !categoriesError && 
                <CategoriesComp 
                    categories={categories} 
                    onToggle={toggleCategory}
                    selectedCategories={productRequest.selectedCategories}
                />
            }
            {content}
            {!loading && !error && (
                <Pagination
                    page={page}
                    totalPages={totalPages}
                    onPageChange={(nextPage) => {
                        setProductRequest(current => ({...current, page: nextPage}));
                    }}
                />
            )}
        </main>
    );
}

function filterProducts(products: Product[], { query, selectedCategories }: ProductRequest): Product[] {
    const search = query.toLowerCase();

    return products.filter(product => {
        const matchesSearch = product.title.toLowerCase().includes(search);
        // No category selected means "all categories".
        const matchesCategory =
            selectedCategories.length === 0 || selectedCategories.includes(product.category);

        return matchesSearch && matchesCategory;
    });
}

type CategoriesCompProps = {
    categories: Category[],
    onToggle: (value:string) => void,
    selectedCategories: string[]
}

const CategoriesComp = ({ categories, onToggle, selectedCategories }:CategoriesCompProps) => {
    return (
        <div className={styles.checkboxContainer}>
            {categories.map((category:Category) => {
                const slug = category.slug;

                return (
                    <label key={slug} className={styles.checkboxChip}>
                        <input
                            type='checkbox'
                            checked={selectedCategories.includes(slug)}
                            onChange={() => onToggle(slug)}
                        />
                        {category.name}
                    </label>
                )
            })}
        </div>
    )
}

type SearchFieldProps = {
    value: string,
    onChange: (value:string) => void
}

const ProductSearch = ({ value, onChange }:SearchFieldProps) => {
    return (
        <label className={styles.productSearch}>
            Search products{" "}
            <input
                type='search'
                value={value}
                onChange={(event) => onChange(event.target.value)}
            />
        </label>
    )
}

type PaginationProps = {
    page: number,
    totalPages: number,
    onPageChange: (nextPage: number) => void
}

function Pagination({ page, totalPages, onPageChange }: PaginationProps) {
  if (totalPages <= 1) return null;

  return (
    <nav className={styles.pagination} aria-label="Product pagination">
      <button
        type="button"
        disabled={page <= 1}
        onClick={() => onPageChange(page - 1)}
      >
        Previous
      </button>

      <span> Page {page} of {totalPages} </span>

      <button
        type="button"
        disabled={page >= totalPages}
        onClick={() => onPageChange(page + 1)}
      >
        Next
      </button>
    </nav>
  );
}