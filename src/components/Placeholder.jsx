import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';

// Stub for modules not yet implemented in the scaffold.
export default function Placeholder({ title }) {
  return (
    <div className="space-y-4">
      <h1 className="text-2xl font-semibold tracking-tight">{title}</h1>
      <Card>
        <CardHeader>
          <CardTitle className="text-base">Coming soon</CardTitle>
        </CardHeader>
        <CardContent className="text-sm text-muted-foreground">
          This module is scaffolded but not yet implemented. The backend route and frontend feature
          will follow the same pattern as the Members module.
        </CardContent>
      </Card>
    </div>
  );
}
