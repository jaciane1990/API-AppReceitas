import { useEffect, useState } from 'react';
import './App.css';

interface Recipe {
  id: number;
  name: string;
  image: string;
  cuisine: string;
  prepTimeMinutes: number;
  cookTimeMinutes: number;
  servings: number;
  caloriesPerServing: number;
  rating: number;
  difficulty: string;
}

interface RecipeDetails extends Recipe {
  ingredients: string[];
  instructions: string[];
}

function App() {
  const [recipes, setRecipes] = useState<Recipe[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [page, setPage] = useState<number>(1);
  const [searchTerm, setSearchTerm] = useState<string>('');
  const [total, setTotal] = useState<number>(0);
  const [sortBy, setSortBy] = useState<string>('');
  const [order, setOrder] = useState<'asc' | 'desc'>('desc');
  const [selectedRecipe, setSelectedRecipe] = useState<RecipeDetails | null>(null);
  const [fade, setFade] = useState<'in' | 'out'>('in');
  const limit = 6;

  const fetchRecipes = async () => {
    setLoading(true);
    try {
      const skip = (page - 1) * limit;

      let url = searchTerm
        ? `https://dummyjson.com/recipes/search?q=${encodeURIComponent(searchTerm)}`
        : `https://dummyjson.com/recipes`;

      url += `&limit=${limit}&skip=${skip}`;

      if (sortBy && sortBy !== 'totalTime') {
        url += `&sortBy=${sortBy}&order=${order}`;
      }

      const res = await fetch(url);
      const data = await res.json();

      let result = data.recipes || [];

      if (sortBy === 'totalTime') {
        result = result.sort((a: Recipe, b: Recipe) => {
          const timeA = a.prepTimeMinutes + a.cookTimeMinutes;
          const timeB = b.prepTimeMinutes + b.cookTimeMinutes;
          return order === 'asc' ? timeA - timeB : timeB - timeA;
        });
      }

      setRecipes(result);
      setTotal(data.total || 0);
    } catch (error) {
      console.error('Erro ao buscar receitas:', error);
    } finally {
      setLoading(false);
    }
  };

  const fetchRecipeDetails = async (id: number) => {
    setLoading(true);
    try {
      const res = await fetch(`https://dummyjson.com/recipes/${id}`);
      const data = await res.json();
      setSelectedRecipe(data);
    } catch (error) {
      console.error('Erro ao buscar detalhes da receita:', error);
    } finally {
      setLoading(false);
    }
  };

  // Função para abrir detalhes com fade e scroll topo
  const openDetails = (id: number) => {
    setFade('out');
    setTimeout(async () => {
      await fetchRecipeDetails(id);
      setFade('in');
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }, 300);
  };

  // Função para voltar à lista com fade e scroll topo
  const goBack = () => {
    setFade('out');
    setTimeout(() => {
      setSelectedRecipe(null);
      setFade('in');
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }, 300);
  };

  useEffect(() => {
    if (!selectedRecipe) {
      fetchRecipes();
    }
  }, [page, searchTerm, sortBy, order, selectedRecipe]);

  const handleSearch = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setPage(1);
    fetchRecipes();
  };

  const totalPages = Math.ceil(total / limit);

  const renderRecipeList = () => (
    <>
      <form onSubmit={handleSearch} className="search-bar">
        <input
          type="text"
          placeholder="Buscar receita..."
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
        />
        <button type="submit">Buscar</button>
      </form>

      <div className="sort-bar">
        <label>Ordenar por:</label>
        <select value={sortBy} onChange={(e) => setSortBy(e.target.value)}>
          <option value="">Nenhum</option>
          <option value="rating">Nota</option>
          <option value="caloriesPerServing">Calorias</option>
          <option value="totalTime">Tempo total</option>
        </select>

        <select value={order} onChange={(e) => setOrder(e.target.value as 'asc' | 'desc')}>
          <option value="desc">Decrescente</option>
          <option value="asc">Crescente</option>
        </select>
      </div>

      {loading ? (
        <p>Carregando receitas...</p>
      ) : recipes.length === 0 ? (
        <p>Nenhuma receita encontrada.</p>
      ) : (
        <div className="grid">
          {recipes.map((recipe) => (
            <div
              key={recipe.id}
              className="card clickable"
              onClick={() => openDetails(recipe.id)}
            >
              <img src={recipe.image} alt={recipe.name} />
              <h2>{recipe.name}</h2>
              <p><strong>Tipo:</strong> {recipe.cuisine}</p>
              <p><strong>Preparo:</strong> {recipe.prepTimeMinutes} min</p>
              <p><strong>Cozimento:</strong> {recipe.cookTimeMinutes} min</p>
              <p><strong>Porções:</strong> {recipe.servings}</p>
              <p><strong>Kcal:</strong> {recipe.caloriesPerServing}</p>
              <p><strong>Nota:</strong> {recipe.rating}</p>
              <p><strong>Dificuldade:</strong> {recipe.difficulty}</p>
            </div>
          ))}
        </div>
      )}

      {recipes.length > 0 && (
        <div className="pagination">
          <button onClick={() => setPage((p) => Math.max(p - 1, 1))} disabled={page === 1}>
            ⬅ Anterior
          </button>
          <span>Página {page} de {totalPages}</span>
          <button onClick={() => setPage((p) => p + 1)} disabled={page >= totalPages}>
            Próxima ➡
          </button>
        </div>
      )}
    </>
  );

  const renderRecipeDetails = () => (
    <div className="details">
      <button className="back-button" onClick={goBack}>
        ← Voltar
      </button>

      <h1>{selectedRecipe?.name}</h1>
      <img src={selectedRecipe?.image} alt={selectedRecipe?.name} className="details-img" />

      <p><strong>Tipo:</strong> {selectedRecipe?.cuisine}</p>
      <p><strong>Preparo:</strong> {selectedRecipe?.prepTimeMinutes} min</p>
      <p><strong>Cozimento:</strong> {selectedRecipe?.cookTimeMinutes} min</p>
      <p><strong>Porções:</strong> {selectedRecipe?.servings}</p>
      <p><strong>Kcal:</strong> {selectedRecipe?.caloriesPerServing}</p>
      <p><strong>Nota:</strong> {selectedRecipe?.rating}</p>
      <p><strong>Dificuldade:</strong> {selectedRecipe?.difficulty}</p>

      <h2>Ingredientes</h2>
      <ul>
        {selectedRecipe?.ingredients.map((ing, i) => (
          <li key={i}>{ing}</li>
        ))}
      </ul>

      <h2>Instruções</h2>
      <ol>
        {selectedRecipe?.instructions.map((inst, i) => (
          <li key={i}>{inst}</li>
        ))}
      </ol>
    </div>
  );

  return (
    <div className={`container fade-${fade}`}>
      {selectedRecipe ? renderRecipeDetails() : renderRecipeList()}
    </div>
  );
}

export default App;
