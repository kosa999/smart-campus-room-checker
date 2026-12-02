import { RoomChecker } from './components/RoomChecker';
import { DurationChecker } from './components/DurationChecker';

function App() {
  return (
    <div className="min-h-screen bg-gradient-to-b from-slate-100 via-slate-50 to-white">
      <RoomChecker />
      <DurationChecker />
    </div>
  );
}

export default App;
