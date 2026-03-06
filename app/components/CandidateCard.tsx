export default function CandidateCard({name, score}:{name:string,score:number}){

    return(
    
    <div className="border p-4 rounded-lg shadow mt-3">
    
    <h3 className="text-lg font-bold">{name}</h3>
    
    <p>Match Score: {score}</p>
    
    <button className="bg-blue-500 text-white px-3 py-1 rounded mt-2">
    View Details
    </button>
    
    </div>
    
    )
    
    }