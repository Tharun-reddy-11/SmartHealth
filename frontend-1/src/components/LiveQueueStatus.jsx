import { useEffect, useState } from "react";
import { LuRadioTower } from "react-icons/lu";

import {
  connectWebSocket,
  disconnectWebSocket
} from "../services/websocketService";

export default function LiveQueueStatus({
  appointmentId,
}) {
  const [queueData, setQueueData] =
    useState(null);
  const [socketState, setSocketState] = useState("Listening for queue updates");

  useEffect(() => {
    connectWebSocket(
      appointmentId,
      (data) => {
        setQueueData(data);
        setSocketState("Live queue updated");
      },
      () => setSocketState("Live queue will reconnect when hospital updates")
    );

    return () => {
      disconnectWebSocket();
    };
  }, [appointmentId]);

  return (
    <div className="rounded-lg border border-slate-200 bg-white p-5">
      <p className="flex items-center gap-2 text-sm font-bold uppercase tracking-wide text-emerald-700">
        <LuRadioTower />
        Live queue status
      </p>

      {queueData ? (
        <div className="mt-4 grid gap-3 md:grid-cols-3">
          <QueueMetric label="Token" value={queueData.tokenNumber} />
          <QueueMetric label="Position" value={queueData.queuePosition} />
          <QueueMetric label="Before you" value={queueData.patientsBeforeYou} />
        </div>
      ) : (
        <p className="mt-3 text-sm text-slate-600">
          {socketState}
        </p>
      )}
    </div>
  );
}

function QueueMetric({ label, value }) {
  return (
    <div className="rounded-md bg-[#f6f8fb] p-4">
      <p className="text-xs font-bold uppercase tracking-wide text-slate-500">{label}</p>
      <p className="mt-2 text-2xl font-black text-slate-950">{value}</p>
    </div>
  );
}
