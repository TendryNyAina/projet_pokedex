
"use client";

import { useState, useEffect } from "react";

export default function Pokemon() {
  const [pokemon, setPokemon] = useState([]);
  const [search, setSearch] = useState("");
  const [currentPage, setCurrentPage] = useState(1);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const pokemonPerPage = 10;

  useEffect(() => {
    fetch("https://pokeapi.co/api/v2/pokemon?limit=100")
      .then(response => {
        if (!response.ok) {
          throw new Error("Impossible de récupérer les Pokémon");
        }
        return response.json();
      })
      .then(data => {
        return Promise.all(
          data.results.map(poke =>
            fetch(poke.url)
              .then(response => {
                if (!response.ok) {
                  throw new Error("Erreur de récupération");
                }
                return response.json();
              })
          )
        );
      })
      .then(allPokemon => {
        setPokemon(allPokemon);
        setLoading(false);
      })
      .catch(() => {
        setError("Une erreur est survenue lors du chargement.");
        setLoading(false);
      });
  }, []);

  const filteredPokemon = pokemon.filter(poke =>
    poke.name.toLowerCase().includes(search.toLowerCase())
  );

  const totalPages = Math.ceil(
    filteredPokemon.length / pokemonPerPage
  );

  const startIndex = (currentPage - 1) * pokemonPerPage;

  const currentPokemon = filteredPokemon.slice(
    startIndex,
    startIndex + pokemonPerPage
  );

  function handleSearch(e) {
    setSearch(e.target.value);
    setCurrentPage(1);
  }

  return (
    <div className="container">
      <h1>Liste des 100 premiers Pokémon</h1>

      <p>
        Découvrez les Pokémon et leurs caractéristiques.
      </p>

      <div className="search-container">
        <input
          type="text"
          placeholder="Rechercher un Pokémon..."
          value={search}
          onChange={handleSearch}
        />
      </div>

      {loading && <p>Chargement des Pokémon...</p>}

      {error && <p className="error">{error}</p>}

      {!loading && !error && (
        <>
          <div className="result-info">
            {filteredPokemon.length} Pokémon trouvé(s)
          </div>

          {filteredPokemon.length === 0 ? (
            <p className="no-result">
              Aucun Pokémon ne correspond à votre recherche.
            </p>
          ) : (
            <>
              <div className="pokemon-grid">
                {currentPokemon.map(poke => (
                  <div
                    className="pokemon-card"
                    key={poke.id}
                  >
                    <img
                      src={
                        poke.sprites.other["official-artwork"].front_default ||
                        poke.sprites.front_default
                      }
                      alt={poke.name}
                    />

                    <h2>{poke.name}</h2>

                    <span className="pokemon-id">
                      #{poke.id}
                    </span>

                    <div className="pokemon-info">
                      <p>
                        <strong>Type :</strong>{" "}
                        {poke.types
                          .map(type => type.type.name)
                          .join(", ")}
                      </p>

                      <p>
                        <strong>Taille :</strong>{" "}
                        {poke.height / 10} m
                      </p>

                      <p>
                        <strong>Poids :</strong>{" "}
                        {poke.weight / 10} kg
                      </p>

                      <p>
                        <strong>Capacités :</strong>{" "}
                        {poke.abilities
                          .map(ability => ability.ability.name)
                          .join(", ")}
                      </p>
                    </div>
                  </div>
                ))}
              </div>

              <div className="pagination">
                <button
                  onClick={() =>
                    setCurrentPage(currentPage - 1)
                  }
                  disabled={currentPage === 1}
                >
                  Précédent
                </button>

                <span>
                  Page {currentPage} / {totalPages}
                </span>

                <button
                  onClick={() =>
                    setCurrentPage(currentPage + 1)
                  }
                  disabled={currentPage === totalPages}
                >
                  Suivant
                </button>
              </div>
            </>
          )}
        </>
      )}
    </div>
  );
}
