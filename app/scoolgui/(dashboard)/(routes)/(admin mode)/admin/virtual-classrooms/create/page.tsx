import { checkAdminAccess, getCurrentUser } from "@/lib/utils/auth";
import { 
  Card, 
  CardContent, 
  CardDescription, 
  CardFooter, 
  CardHeader, 
  CardTitle 
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { createVirtualClassroom } from "@/lib/actions/virtual-classroom";

export default async function CreateVirtualClassroomPage() {
  // Check admin access
  await checkAdminAccess();
  
  // Get current user
  const user = await getCurrentUser();
  if (!user) return null;
  
  return (
      <div className="p-6">
        <div className="mb-6">
          <h1 className="text-3xl font-bold">Create Virtual Classroom</h1>
          <p className="text-muted-foreground">Create a new virtual classroom for teaching and learning</p>
        </div>
        
        <div className=" flex justify-center items-center">
          <Card>
            <form action={createVirtualClassroom}>
              <CardHeader>
                <CardTitle>Classroom Details</CardTitle>
                <CardDescription>
                  Fill in the information below to create a new virtual classroom.
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-6">
                <div className="space-y-2">
                  <Label htmlFor="name">Classroom Name</Label>
                  <Input 
                    id="name" 
                    name="name" 
                    placeholder="e.g., Advanced Web Development" 
                    required 
                  />
                </div>
                
                <div className="space-y-2">
                  <Label htmlFor="description">Description</Label>
                  <Textarea 
                    id="description" 
                    name="description" 
                    placeholder="Provide a detailed description of what students will learn..."
                    rows={4}
                    required
                  />
                </div>
                
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div className="space-y-2">
                    <Label htmlFor="level">Level</Label>
                    <Input 
                      id="level" 
                      name="level" 
                      placeholder="e.g., Beginner, Intermediate, Advanced" 
                      required 
                    />
                  </div>
                  
                  <div className="space-y-2">
                    <Label htmlFor="price">Prix (GNF)</Label>
                    <Input 
                      id="price" 
                      name="price" 
                      type="number" 
                      min="0"
                      step="5000.00"
                      placeholder="1000.00" 
                      required 
                    />
                  </div>
                </div>
                
                <div className="space-y-2">
                  <Label htmlFor="imageUrl">Cover Image URL (Optional)</Label>
                  <Input 
                    id="imageUrl" 
                    name="imageUrl" 
                    placeholder="https://example.com/classroom-image.jpg" 
                  />
                </div>
              </CardContent>
              <CardFooter className="flex justify-between">
                <Button variant="outline" asChild>
                  <a href="/scoolgui/admin/virtual-classrooms">Cancel</a>
                </Button>
                <Button type="submit">Create Classroom</Button>
              </CardFooter>
            </form>
          </Card>
        </div>
      </div>
  );
}