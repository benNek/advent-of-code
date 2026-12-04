export default async function getLines(): Promise<string[]> {
  return (await Bun.file(process.env.FILE_PATH + "/input.txt").text()).split(
    "\n"
  );
}