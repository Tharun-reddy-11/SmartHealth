import SockJS from "sockjs-client";
import { over } from "stompjs";

let stompClient = null;

export const connectWebSocket = (
  appointmentId,
  onMessageReceived,
  onConnectionError = () => {}
) => {
  const socket = new SockJS("http://localhost:8080/ws");
  const client = over(socket);
  stompClient = client;
  client.debug = () => {};

  client.connect(
    {},
    () => {
      if (stompClient !== client) {
        return;
      }

      try {
        client.subscribe(
          `/topic/queue/${appointmentId}`,
          (message) => {
            const data = JSON.parse(message.body);
            onMessageReceived(data);
          }
        );
      } catch (error) {
        onConnectionError(error);
      }
    },
    () => {
      onConnectionError();
    }
  );
};

export const disconnectWebSocket = () => {
  const client = stompClient;
  stompClient = null;

  try {
    if (client?.connected) {
      client.disconnect(() => {});
    }
  } catch (error) {
    console.log("Queue socket cleanup skipped", error);
  }
};

export const connectCareRequestSocket = ({
  patientId,
  hospitalId,
  admin = false,
  onEvent,
  onConnectionError = () => {},
}) => {
  const socket = new SockJS("http://localhost:8080/ws");
  const client = over(socket);
  const topics = [
    admin ? "/topic/admin/care-requests" : null,
    patientId ? `/topic/care-requests/patient/${patientId}` : null,
    hospitalId ? `/topic/care-requests/hospital/${hospitalId}` : null,
    !patientId && !hospitalId && !admin ? "/topic/care-requests" : null,
  ].filter(Boolean);
  let subscriptions = [];
  let closed = false;

  client.debug = () => {};
  client.connect(
    {},
    () => {
      if (closed) {
        client.disconnect(() => {});
        return;
      }

      try {
        subscriptions = topics.map((topic) =>
          client.subscribe(topic, (message) => {
            onEvent(JSON.parse(message.body));
          })
        );
      } catch (error) {
        onConnectionError(error);
      }
    },
    () => {
      onConnectionError();
    }
  );

  return () => {
    closed = true;

    try {
      subscriptions.forEach((subscription) => subscription?.unsubscribe?.());

      if (client.connected) {
        client.disconnect(() => {});
      }
    } catch (error) {
      console.log("Care request socket cleanup skipped", error);
    }
  };
};
