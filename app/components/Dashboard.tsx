import CandidateCard from "./CandidateCard";

export default function Dashboard({candidates}:{candidates:any[]}){

return(

<div className="mt-8">

<h2 className="text-2xl font-bold">Candidate Rankings</h2>

{candidates.map((c,i)=>(
<CandidateCard key={i} name={c.name} score={c.score}/>
))}

</div>

)

}