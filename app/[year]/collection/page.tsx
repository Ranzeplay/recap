import NotFound from "@/app/not-found";

export function generateStaticParams() {
    return [
        {
            year: "2023",
        },
    ];
}

export default function Page(
    { params }: { params: Promise<{ year: string }> }
) {
    void params;

    return <NotFound />
}
