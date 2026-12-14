import { useEffect } from 'react';
import './App.css'
import React from 'react';

interface HormoneResults {
  code: string;
  units: string;
  value: number;
}

interface Results {
  id: number;
  userId: number;
  hormoneResults: Array<HormoneResults>;
  status: string; //added to match status field the backend sends
  reasons: string[]; //reasons of why a result is not in range
}

const fetchResults = async () => {
  try {
    const res = await fetch("http://localhost:52863/results")
    const json = await res.json()
    return json as Results[]
  } catch (error) {
    console.error(error)
  }
  return []
}

function App() {

  const [results, setResults] = React.useState<Results[]>([])

  //starting on all, remembers which filter was selected
  const [statusFilter, setStatusFilter] = React.useState("ALL")
  
  useEffect(() => {
    fetchResults().then(results => {
      setResults(results)
    })
  }, [])

  //runs new option picked from dropdown also saving the option.
  function handleFilterChange(event: React.ChangeEvent<HTMLSelectElement>) {
    setStatusFilter(event.target.value)
  }

  // logic behind function deciding what to return based on two conditions being true or false          
function matchesFilter(result: Results) {
  return statusFilter === "ALL" || result.status === statusFilter
}

//applies function to whole list of results
const filteredResults = results.filter(matchesFilter)
  return (
    <div> 
      <h2>Hertility admin dashboard</h2>
      <h1>Hormone results</h1>

      {/* Drop down to filter results */}
      <label>
        filter by status:{""}
        <select value={statusFilter} onChange={handleFilterChange}>
          <option value="ALL">ALL</option>
          <option value="IN RANGE"> In range</option>
          <option value="NOT IN RANGE">Not in range</option>
        </select>
      </label>

      <div className="results">
        <div className="resultsHeader">
          <p>result id</p>
          <p>user id</p>
          <p>status</p>
        </div>
        <div className="resultsList">
          {
            filteredResults.map(result => {

              return (
                <div className="resultsItem" key={result.id}>
                    <p>{result.id}</p>
                    <p>{result.userId}</p>
                    
                    {/* hovering over the status showing why its not in range. */}
                    <p title={result.reasons.join("\n")}>{result.status}</p>
                </div>
              )
            })
          }
        </div>
      </div>
    </div>
  )
}

export default App
