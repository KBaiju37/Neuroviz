import Link from 'next/link';
import { Brain, LineChart, Globe, Cpu, ArrowRight } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';

export default function Home() {
  const features = [
    {
      title: 'EEG Data Explorer',
      description: 'Visualize multi-channel EEG waveforms with interactive controls',
      icon: LineChart,
      href: '/explorer',
      color: 'text-blue-600',
    },
    {
      title: '3D Brain Mapping',
      description: 'Real-time topographic brain activity visualization',
      icon: Globe,
      href: '/brainmap',
      color: 'text-green-600',
    },
    {
      title: 'ML Analytics',
      description: 'Train models for person identification and mental state detection',
      icon: Cpu,
      href: '/ml-dashboard',
      color: 'text-purple-600',
    },
  ];
  
  return (
    <div className="container mx-auto px-4 py-12">
      <div className="text-center mb-16">
        <div className="flex justify-center mb-4">
          <Brain className="h-20 w-20 text-blue-600" />
        </div>
        <h1 className="text-5xl font-bold mb-4 bg-gradient-to-r from-blue-600 to-purple-600 text-transparent bg-clip-text">
          NeuroViz Platform
        </h1>
        <p className="text-xl text-gray-600 max-w-2xl mx-auto">
          Professional BCI data visualization and analysis tool. 
          Ready for real EEG data from any device.
        </p>
        <div className="mt-8 space-x-4">
          <Button asChild size="lg">
            <Link href="/explorer">
              Start Exploring
              <ArrowRight className="ml-2 h-4 w-4" />
            </Link>
          </Button>
        </div>
      </div>
      
      <div className="grid md:grid-cols-3 gap-8 mb-16">
        {features.map((feature) => (
          <Link key={feature.title} href={feature.href}>
            <Card className="h-full hover:shadow-lg transition-shadow cursor-pointer">
              <CardHeader>
                <feature.icon className={`h-12 w-12 ${feature.color} mb-4`} />
                <CardTitle>{feature.title}</CardTitle>
                <CardDescription>{feature.description}</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="flex items-center text-blue-600">
                  <span className="text-sm font-medium">Try now</span>
                  <ArrowRight className="ml-1 h-4 w-4" />
                </div>
              </CardContent>
            </Card>
          </Link>
        ))}
      </div>
    </div>
  );
}
