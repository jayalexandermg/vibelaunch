export default function Home() {
  return (
    <main className="flex min-h-screen flex-col items-center justify-center p-24">
      <div className="text-center">
        <h1 className="text-4xl font-bold mb-4">{{projectName}}</h1>
        <p className="text-lg text-gray-600 mb-8">{{description}}</p>
        <div className="bg-gray-100 rounded-lg p-6 max-w-md">
          <p className="text-sm text-gray-500">Ready to build. Start editing <code className="bg-gray-200 px-1 rounded">src/app/page.tsx</code></p>
        </div>
      </div>
    </main>
  );
}
