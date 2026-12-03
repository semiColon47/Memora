

function Message({ message }) {
  return (
    <p className="mx-auto my-5 w-4/5 text-center text-lg font-semibold text-muted-foreground">
      <span role="img">👋</span> {message}
    </p>
  );
}

export default Message;
