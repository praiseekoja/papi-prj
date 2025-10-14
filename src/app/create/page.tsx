'use client';

import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { PlusIcon, TrashIcon, ChevronRightIcon, ChevronLeftIcon } from '@/components/icons';
import { cn } from '@/lib/utils';
import { toast } from 'sonner';
import { useGovernanceContract } from '@/lib/governance';

const steps = ['Basic Info', 'Parameters', 'Voting Options', 'Review'];

export default function CreateProposalPage() {
  const [currentStep, setCurrentStep] = useState(0);
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [type, setType] = useState('');
  const [votingPeriod, setVotingPeriod] = useState('7');
  const [quorum, setQuorum] = useState('10');
  const [executionDelay, setExecutionDelay] = useState('1');
  const [options, setOptions] = useState(['', '']);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const { createProposal, isConnected } = useGovernanceContract();

  const addOption = () => {
    setOptions([...options, '']);
  };

  const removeOption = (index: number) => {
    if (options.length > 2) {
      setOptions(options.filter((_, i) => i !== index));
    }
  };

  const updateOption = (index: number, value: string) => {
    const newOptions = [...options];
    newOptions[index] = value;
    setOptions(newOptions);
  };

  const handleNext = () => {
    if (currentStep < steps.length - 1) {
      setCurrentStep(currentStep + 1);
    }
  };

  const handleBack = () => {
    if (currentStep > 0) {
      setCurrentStep(currentStep - 1);
    }
  };

  const handleSubmit = async () => {
    if (!isConnected) {
      toast.error('Please connect your wallet first');
      return;
    }

    if (!isStepValid()) {
      toast.error('Please fill in all required fields');
      return;
    }

    setIsSubmitting(true);

    try {
      await createProposal({
        title,
        description,
        type,
        votingPeriod,
        quorum,
        executionDelay,
        options: options.filter((opt) => opt.trim() !== ''),
      });

      // Reset form after successful submission
      setTitle('');
      setDescription('');
      setType('');
      setVotingPeriod('7');
      setQuorum('10');
      setExecutionDelay('1');
      setOptions(['', '']);
      setCurrentStep(0);

      toast.success('Proposal created successfully!', {
        description: 'Your proposal has been submitted to the blockchain.',
      });
    } catch (error) {
      console.error('Error creating proposal:', error);
      toast.error('Failed to create proposal', {
        description: 'Please try again or check your wallet connection.',
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  const isStepValid = () => {
    switch (currentStep) {
      case 0:
        return title && description && type;
      case 1:
        return votingPeriod && quorum && executionDelay;
      case 2:
        return options.every((opt) => opt.trim()) && options.length >= 2;
      default:
        return true;
    }
  };

  return (
    <div className='min-h-full bg-background'>
      <div className='mx-auto px-6 py-8 max-w-5xl'>
        {/* Header Section */}
        <div className='mb-12'>
          <div className='flex items-center gap-4 mb-4'>
            <div className='h-12 w-12 rounded-xl bg-primary/10 flex items-center justify-center'>
              <PlusIcon className='h-6 w-6 text-primary' />
            </div>
            <div className='flex-1'>
              <h1 className='text-4xl font-bold text-foreground'>Create Proposal</h1>
              <p className='text-muted-foreground text-lg'>Submit a new governance proposal to the community</p>
            </div>
            {/* Wallet Connection Status */}
            <div className='text-right'>
              {isConnected ? (
                <div className='text-sm'>
                  <div className='flex items-center gap-2 text-success'>
                    <div className='h-2 w-2 rounded-full bg-success'></div>
                    <span>Wallet Connected</span>
                  </div>
                  <p className='text-muted-foreground'>Ready to submit proposals</p>
                </div>
              ) : (
                <div className='text-sm'>
                  <div className='flex items-center gap-2 text-warning'>
                    <div className='h-2 w-2 rounded-full bg-warning'></div>
                    <span>Wallet Not Connected</span>
                  </div>
                  <p className='text-muted-foreground'>Connect wallet to submit</p>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Progress Steps */}
        <div className='mb-12'>
          <div className='relative'>
            <div className='flex items-center justify-between relative z-10'>
              {steps.map((step, index) => (
                <div key={step} className='flex flex-col items-center'>
                  <div className='flex items-center'>
                    <div
                      className={cn(
                        'h-12 w-12 rounded-full flex items-center justify-center font-semibold text-sm transition-all duration-300 border-2',
                        index < currentStep
                          ? 'bg-primary text-primary-foreground border-primary shadow-lg'
                          : index === currentStep
                            ? 'bg-primary text-primary-foreground border-primary shadow-lg scale-110'
                            : 'bg-background text-muted-foreground border-border',
                      )}>
                      {index < currentStep ? '✓' : index + 1}
                    </div>
                    {index < steps.length - 1 && (
                      <div className='hidden sm:block'>
                        <div
                          className={cn(
                            'h-1 w-24 lg:w-32 ml-2 transition-all duration-300',
                            index < currentStep ? 'bg-primary' : 'bg-border',
                          )}
                        />
                      </div>
                    )}
                  </div>
                  <span
                    className={cn(
                      'text-sm mt-3 text-center font-medium transition-colors duration-300',
                      index <= currentStep ? 'text-foreground' : 'text-muted-foreground',
                    )}>
                    {step}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Main Content Card */}
        <Card className='bg-card border-border shadow-lg'>
          <div className='p-8'>
            {/* Step Content */}
            <div className='min-h-[400px]'>
              {currentStep === 0 && (
                <div className='space-y-8'>
                  <div className='text-center mb-8'>
                    <h2 className='text-2xl font-semibold text-foreground mb-2'>Basic Information</h2>
                    <p className='text-muted-foreground'>Provide the essential details for your proposal</p>
                  </div>

                  <div className='space-y-6'>
                    <div className='space-y-3'>
                      <Label htmlFor='title' className='text-foreground font-medium text-base'>
                        Proposal Title *
                      </Label>
                      <Input
                        id='title'
                        placeholder='Enter a clear, descriptive title'
                        value={title}
                        onChange={(e) => setTitle(e.target.value)}
                        className='bg-background border-border h-12 text-base focus:ring-2 focus:ring-primary/20'
                      />
                      <p className='text-sm text-muted-foreground'>Make it concise and descriptive</p>
                    </div>

                    <div className='space-y-3'>
                      <Label htmlFor='description' className='text-foreground font-medium text-base'>
                        Description *
                      </Label>
                      <Textarea
                        id='description'
                        placeholder='Provide detailed information about your proposal, including objectives, rationale, and expected outcomes...'
                        value={description}
                        onChange={(e) => setDescription(e.target.value)}
                        rows={8}
                        className='bg-background border-border text-base focus:ring-2 focus:ring-primary/20 resize-none'
                      />
                      <p className='text-sm text-muted-foreground'>Be thorough and clear in your explanation</p>
                    </div>

                    <div className='space-y-3'>
                      <Label htmlFor='type' className='text-foreground font-medium text-base'>
                        Proposal Type *
                      </Label>
                      <Select value={type} onValueChange={setType}>
                        <SelectTrigger className='bg-background border-border h-12 text-base focus:ring-2 focus:ring-primary/20'>
                          <SelectValue placeholder='Select the type of proposal' />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value='Treasury'>💰 Treasury - Budget and funding requests</SelectItem>
                          <SelectItem value='Governance'>🏛️ Governance - Protocol changes and rules</SelectItem>
                          <SelectItem value='Technical'>⚙️ Technical - System upgrades and features</SelectItem>
                          <SelectItem value='Community'>👥 Community - Events and initiatives</SelectItem>
                          <SelectItem value='Other'>📋 Other - General proposals</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                  </div>
                </div>
              )}

              {currentStep === 1 && (
                <div className='space-y-8'>
                  <div className='text-center mb-8'>
                    <h2 className='text-2xl font-semibold text-foreground mb-2'>Voting Parameters</h2>
                    <p className='text-muted-foreground'>Configure how voting will work for this proposal</p>
                  </div>

                  <div className='grid grid-cols-1 lg:grid-cols-3 gap-8'>
                    <div className='space-y-4'>
                      <Label className='text-foreground font-medium text-base'>Voting Period</Label>
                      <RadioGroup value={votingPeriod} onValueChange={setVotingPeriod} className='space-y-3'>
                        {[
                          { value: '3', label: '3 days', desc: 'Quick decisions' },
                          { value: '7', label: '7 days', desc: 'Standard period' },
                          { value: '14', label: '14 days', desc: 'Extended discussion' },
                          { value: '30', label: '30 days', desc: 'Major changes' },
                        ].map((option) => (
                          <div
                            key={option.value}
                            className='flex items-start space-x-3 p-3 border border-border rounded-lg hover:border-primary/50 transition-colors'>
                            <RadioGroupItem value={option.value} id={`period-${option.value}`} className='mt-1' />
                            <div className='flex-1'>
                              <Label
                                htmlFor={`period-${option.value}`}
                                className='cursor-pointer text-foreground font-medium'>
                                {option.label}
                              </Label>
                              <p className='text-sm text-muted-foreground'>{option.desc}</p>
                            </div>
                          </div>
                        ))}
                      </RadioGroup>
                    </div>

                    <div className='space-y-4'>
                      <Label className='text-foreground font-medium text-base'>Quorum Threshold</Label>
                      <RadioGroup value={quorum} onValueChange={setQuorum} className='space-y-3'>
                        {[
                          { value: '5', label: '5%', desc: 'Low threshold' },
                          { value: '10', label: '10%', desc: 'Recommended' },
                          { value: '20', label: '20%', desc: 'High engagement' },
                          { value: '25', label: '25%', desc: 'Maximum threshold' },
                        ].map((option) => (
                          <div
                            key={option.value}
                            className='flex items-start space-x-3 p-3 border border-border rounded-lg hover:border-primary/50 transition-colors'>
                            <RadioGroupItem value={option.value} id={`quorum-${option.value}`} className='mt-1' />
                            <div className='flex-1'>
                              <Label
                                htmlFor={`quorum-${option.value}`}
                                className='cursor-pointer text-foreground font-medium'>
                                {option.label}
                              </Label>
                              <p className='text-sm text-muted-foreground'>{option.desc}</p>
                            </div>
                          </div>
                        ))}
                      </RadioGroup>
                    </div>

                    <div className='space-y-4'>
                      <Label className='text-foreground font-medium text-base'>Execution Delay</Label>
                      <RadioGroup value={executionDelay} onValueChange={setExecutionDelay} className='space-y-3'>
                        {[
                          { value: '0', label: 'Immediately', desc: 'Execute right away' },
                          { value: '1', label: '1 day', desc: 'Short delay' },
                          { value: '2', label: '2 days', desc: 'Standard delay' },
                          { value: '7', label: '7 days', desc: 'Long delay' },
                        ].map((option) => (
                          <div
                            key={option.value}
                            className='flex items-start space-x-3 p-3 border border-border rounded-lg hover:border-primary/50 transition-colors'>
                            <RadioGroupItem value={option.value} id={`delay-${option.value}`} className='mt-1' />
                            <div className='flex-1'>
                              <Label
                                htmlFor={`delay-${option.value}`}
                                className='cursor-pointer text-foreground font-medium'>
                                {option.label}
                              </Label>
                              <p className='text-sm text-muted-foreground'>{option.desc}</p>
                            </div>
                          </div>
                        ))}
                      </RadioGroup>
                    </div>
                  </div>
                </div>
              )}

              {currentStep === 2 && (
                <div className='space-y-8'>
                  <div className='text-center mb-8'>
                    <h2 className='text-2xl font-semibold text-foreground mb-2'>Voting Options</h2>
                    <p className='text-muted-foreground'>Define the choices voters will have</p>
                  </div>

                  <div className='space-y-6'>
                    <div>
                      <Label className='text-foreground font-medium text-base mb-4 block'>
                        Voting Options (minimum 2 required)
                      </Label>
                      <div className='space-y-4'>
                        {options.map((option, index) => (
                          <div key={index} className='flex gap-3 items-start'>
                            <div className='flex-1'>
                              <Input
                                placeholder={`Option ${index + 1} - e.g., "Yes", "No", "Abstain"`}
                                value={option}
                                onChange={(e) => updateOption(index, e.target.value)}
                                className='bg-background border-border h-12 text-base focus:ring-2 focus:ring-primary/20'
                              />
                            </div>
                            {options.length > 2 && (
                              <Button
                                variant='outline'
                                size='icon'
                                onClick={() => removeOption(index)}
                                className='shrink-0 h-12 w-12 hover:bg-destructive/10 hover:border-destructive/50'>
                                <TrashIcon className='h-4 w-4' />
                              </Button>
                            )}
                          </div>
                        ))}
                      </div>
                      {options.length < 5 && (
                        <Button
                          variant='outline'
                          onClick={addOption}
                          className='mt-6 gap-2 bg-background hover:bg-primary/5'>
                          <PlusIcon className='h-4 w-4' />
                          Add Another Option
                        </Button>
                      )}
                    </div>
                  </div>
                </div>
              )}

              {currentStep === 3 && (
                <div className='space-y-8'>
                  <div className='text-center mb-8'>
                    <h2 className='text-2xl font-semibold text-foreground mb-2'>Review & Submit</h2>
                    <p className='text-muted-foreground'>Please review your proposal before submitting</p>
                  </div>

                  <div className='space-y-6'>
                    <div className='bg-secondary/30 p-6 rounded-xl border border-border'>
                      <h4 className='text-lg font-semibold text-foreground mb-3'>Proposal Summary</h4>
                      <div className='grid grid-cols-1 lg:grid-cols-2 gap-6'>
                        <div>
                          <p className='text-sm text-muted-foreground mb-2'>Title</p>
                          <p className='text-foreground font-medium text-base'>{title || 'Not specified'}</p>
                        </div>
                        <div>
                          <p className='text-sm text-muted-foreground mb-2'>Type</p>
                          <p className='text-foreground font-medium'>{type || 'Not specified'}</p>
                        </div>
                        <div>
                          <p className='text-sm text-muted-foreground mb-2'>Voting Period</p>
                          <p className='text-foreground font-medium'>{votingPeriod} days</p>
                        </div>
                        <div>
                          <p className='text-sm text-muted-foreground mb-2'>Quorum Threshold</p>
                          <p className='text-foreground font-medium'>{quorum}%</p>
                        </div>
                      </div>
                    </div>

                    <div className='bg-secondary/30 p-6 rounded-xl border border-border'>
                      <p className='text-sm text-muted-foreground mb-2'>Description</p>
                      <p className='text-foreground leading-relaxed'>{description || 'No description provided'}</p>
                    </div>

                    <div className='bg-secondary/30 p-6 rounded-xl border border-border'>
                      <p className='text-sm text-muted-foreground mb-3'>Voting Options</p>
                      <div className='space-y-2'>
                        {options.map((option, index) => (
                          <div key={index} className='flex items-center gap-3'>
                            <div className='h-2 w-2 rounded-full bg-primary'></div>
                            <span className='text-foreground'>{option || `Option ${index + 1}`}</span>
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>
                </div>
              )}
            </div>

            {/* Navigation Buttons */}
            <div className='flex justify-between items-center mt-12 pt-6 border-t border-border'>
              <Button
                variant='outline'
                onClick={handleBack}
                disabled={currentStep === 0}
                className='gap-2 bg-background hover:bg-secondary px-6 h-12'>
                <ChevronLeftIcon className='h-4 w-4' />
                Back
              </Button>

              <div className='flex items-center gap-3'>
                <span className='text-sm text-muted-foreground'>
                  Step {currentStep + 1} of {steps.length}
                </span>
                {currentStep < steps.length - 1 ? (
                  <Button onClick={handleNext} disabled={!isStepValid()} className='gap-2 px-6 h-12'>
                    Next Step
                    <ChevronRightIcon className='h-4 w-4' />
                  </Button>
                ) : (
                  <Button
                    onClick={handleSubmit}
                    disabled={!isStepValid() || isSubmitting}
                    className='gap-2 px-8 h-12 bg-primary hover:bg-primary/90'>
                    <PlusIcon className='h-4 w-4' />
                    {isSubmitting ? 'Creating Proposal...' : 'Submit Proposal'}
                  </Button>
                )}
              </div>
            </div>
          </div>
        </Card>
      </div>
    </div>
  );
}
