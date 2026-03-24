export default function MainPanel({ children }) {
	return (
	  <main className="flex-1 overflow-y-auto bg-dark-2">
		<div className=" mx-auto">
		  {children}
		</div>
	  </main>
	)
  }