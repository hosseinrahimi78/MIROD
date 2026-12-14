import '../General.css'
import { Hero } from "../Components/Hero/Hero"
import { Trend } from '../Components/Trend/Trend'
import { HowItWorks } from '../Components/HowItWorks/HowItWorks'
import { QuickAccess } from "../Components/QuickAccess/QuickAccess";
export function Home() {

  return (
    <>
      <Hero></Hero>
      <QuickAccess></QuickAccess>
      <Trend></Trend>
      <HowItWorks></HowItWorks>

    </>
  )
}

