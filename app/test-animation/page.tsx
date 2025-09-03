import GSAPTest from '@/components/animations/GSAPTest';

export default function TestAnimationPage() {
  return (
    <div>
      <div className="h-screen bg-red-100 flex items-center justify-center">
        <h1 className="text-4xl font-bold">Scroll down to see animation</h1>
      </div>
      <GSAPTest />
      <div className="h-screen bg-green-100 flex items-center justify-center">
        <h1 className="text-4xl font-bold">Animation should have triggered above</h1>
      </div>
    </div>
  );
}